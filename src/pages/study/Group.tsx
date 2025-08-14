import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getStudyFeed } from '../../api/page';
import { joinStudy, submitRecord, getRecordPage, getComments } from '../../api/study';
import { fetchUser } from '../../api/user';
import RecordDetail from '../../components/study-group/RecordDetail';
import PaginationComponent from "../../components/pagination/Pagination";
import './Group.css'
import { useQuery } from '@tanstack/react-query';

interface StudyDetail {
  id: number;
  title: string;
  description: string;
  creatorName: string;
  startDate: string;
  endDate: string;
  participantsMax: number;
  recruitDeadline: string;
}

interface RecordList {
  id: number;
  authorName: string;
  title: string;
  createdAt: string;
  content?: string;
  comments?: [];
}

interface Participants {
  nickname: string;
}

function Group() {
  // 사용자 정보, 로그인 상태
  const { data: user } = useQuery({ queryKey: ['getUser'], queryFn: fetchUser });

  // URL 파라미터에서 스터디 ID 가져오기
  const { id: studyId } = useParams() as { id: string };

  // API 응답 데이터 상태 관리
  const [isParticipant, setIsParticipant] = useState(false);
  const [studyDetail, setStudyDetail] = useState<StudyDetail>();
  const [participantNum, setParticipantNum] = useState(0);
  const [recordList, setRecordList] = useState<RecordList[]>([]);
  const [participants, setParticipants] = useState<Participants[]>([]);

  // 페이지네이션 관련 상태
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const blockSize = 5;

  // 기록 작성 폼 관련 상태
  const [showForm, setShowForm] = useState(false);
  const [newRecord, setNewRecord] = useState({ title: '', content: '' });

  // 열려있는 기록 ID 관리
  const [openRecordId, setOpenRecordId] = useState<number | null>(null);

  // 데이터 불러오기 관련
  // 1. 스터디 정보 + 모든 기록 목록 초기 로딩
  useEffect(() => {
    if (!studyId) return;
    const fetchAll = async () => {
      try {
        const res = await getStudyFeed(studyId);
        setIsParticipant(res.data.isParticipant);
        setStudyDetail(res.data.studyDetail);
        setParticipantNum(res.data.participantNum);
        setRecordList(res.data.recordList);
        setTotalPages(res.data.totalPages);
        setParticipants(res.data.participantsList);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAll();
  }, [studyId]);

  // 2. 특정 페이지 기록 목록만 가져오기 (페이지네이션용)
  useEffect(() => {
    if (!studyId) return;
    const fetchRecordPage = async () => {
      try {
        const res = await getRecordPage(studyId, currentPage);
        setRecordList(res.data?.recordList);
        setTotalPages(res.data?.totalPages);
        setOpenRecordId(null);
      } catch (err) {
        console.log(err);
      }
    };
    fetchRecordPage();
  }, [studyId, currentPage]);

  // 3. 수정된 기록 반영 (제목/내용 수정 후 업데이트)
  const fetchRecord = async (updatedRecord: RecordList) => {
    try {
      setRecordList((prev) =>
        prev?.map((r) =>
          r.id === updatedRecord.id ? {
            ...r,
            title: updatedRecord.title,
            content: updatedRecord.content,
          } : r
        )
      )
    } catch (err) {
      console.error(err);
    }
  }

  // 4. 특정 기록의 댓글만 갱신 (댓글 작성/수정 후)
  const fetchCommentsForRecord = async (recordId: number) => {
    try {
      const res = await getComments(recordId);
      setRecordList((prev) =>
        prev?.map((r) =>
          r.id === recordId ? { ...r, comments: res.data } : r
        )
      );
    } catch (err) {
      console.error('댓글 불러오기 실패', err);
    }
  };


  // 스터디 종료 여부 체크
  const isEnded = studyDetail && new Date() > new Date(studyDetail.endDate);


  // 이벤트 핸들러
  // 1. 스터디 참여 요청
  const handleJoinStudy = async () => {
    if (window.confirm('스터디에 참여하겠습니까?')) {
      try {
        await joinStudy(studyId);
        alert('스터디 가입 완료');
        location.reload();
      } catch (err) {
        console.log(err);
        alert('가입 실패했습니다.');
      }
    }
  }

  // 2. 기록 작성 입력 값 변경 핸들러
  const handleRecordChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewRecord(prev => ({ ...prev, [name]: value }));
  };


  // 3. 기록 제출 요청
  const toggleRecordSubmitForm = () => setShowForm(prev => !prev);
  const handleRecordSubmit = async (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      if (!newRecord.title.trim() || !newRecord.content.trim()) {
        alert('제목과 내용을 입력해주세요.');
        return;
      }
      const res = await submitRecord(studyId, newRecord);
      setRecordList(prev => [res.data, ...prev]);
      setOpenRecordId(res.data.id);
      setNewRecord({ title: '', content: '' });
      setShowForm(false);
    } catch (err) {
      console.log(err);
      alert('제출 실패');
    }
  }

  // 4. 특정 기록 펼치기/접기 (상세 보기)
  const toggleRecordDetail = (id: number) => {
    setOpenRecordId(prev => (prev === id ? null : id));
  };

  return (
    <>
      <section className="studyInfo">
        <h2>{studyDetail?.title}</h2>
        <p>{studyDetail?.description}</p>
        <ul>
          <li>스터디 기간</li><li>{studyDetail?.startDate.toString().split("T")[0]} ~ {studyDetail?.endDate.toString().split("T")[0]}</li>
          <li>참여인원</li><li>{participantNum} / {studyDetail?.participantsMax}</li>
          <li>방장</li><li>{studyDetail?.creatorName}</li>
          <li>멤버</li><li>{participants?.map((p, i) => (<span className="memberList" key={i}>{p.nickname}</span>))}</li>
        </ul>
      </section>
      <section className="buttonSection">
        {isEnded ? <div className="finished">스터디 완료</div>
          : isParticipant ? <>
            <button className="recordToggleButton" onClick={toggleRecordSubmitForm}>기록 남기기</button>
            {showForm && (
              <form className="recordForm">
                <div className="fieldGroup">
                  <label htmlFor="title" className="label">제목</label>
                  <input id="title" name="title" className="input" value={newRecord.title} onChange={handleRecordChange} />
                </div>

                <div className="fieldGroup">
                  <label htmlFor="content" className="label">내용</label>
                  <textarea id="content" name="content" className="textarea" value={newRecord.content} onChange={handleRecordChange} />
                </div>

                <div className="buttonWrapper">
                  <button type="submit" className="submitRecordButton" onClick={handleRecordSubmit}>등록</button>
                </div>
              </form>)}
          </>
            : (
              <button className="joinButton" onClick={handleJoinStudy}>참여하기</button>
            )}
      </section>
      <section>
        <h2>기록 목록</h2>
        <div className="recordList">
          <ul>
            <li>작성자</li>
            <li>제목</li>
            <li>날짜</li>
          </ul>
          {recordList?.map((r) => (
            <div key={r.id}>
              <ul onClick={() => toggleRecordDetail(r.id)}
                className={isParticipant
                  ? "recordRowParticipant"
                  : "recordRow"}>
                <li>{r.authorName}</li>
                <li>{r.title}</li>
                <li>{r.createdAt.toString().split("T")[0]}</li>
              </ul>
              {isParticipant && openRecordId === r.id && user && (
                <RecordDetail
                  recordId={r.id}
                  isAuthor={user && user.nickname === r.authorName ? true : false}
                  title={r.title ?? ''}
                  content={r.content ?? ''}
                  comments={r.comments ?? []}
                  onCommentSubmit={fetchCommentsForRecord}
                  onRecordModify={fetchRecord}
                  user={user} />
                  /* 갱신 함수를 하위 컴포넌트로 전달 */)}
            </div>
          ))}
          <PaginationComponent
            currentPage={currentPage}
            totalPages={totalPages}
            blockSize={blockSize}
            onPageChange={setCurrentPage}
          />
        </div>
      </section>
    </>
  );
}

export default Group