import { getMain } from '../api/page';
import { fetchUser } from '../api/user';
import StudySearch from '../components/study-card/StudySearch';
import StudyStatus from '../components/study-card/StudyStatus';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import './Home.css'
import { useEffect } from 'react';


interface MyStudyList {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  role: string;
  recruitDeadline: string;
  participantsMax: number;
}

interface SearchStudyList {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  participantsNum: number;
  participantsMax: number;
  recruitDeadline: string;
}


function Home() {
  const navigate = useNavigate();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchUser,
    retry: false,
  });
  const { data: mainData, isLoading: mainLoading } = useQuery({
    queryKey: ['main'], 
    queryFn: getMain,
    enabled: !userLoading && user?.isLoggedIn,
    retry: false,
  });

  // 로그인 체크 후 이동
  useEffect(() => {
    if (!userLoading && user?.isLoggedIn === false) {
      navigate('/login');
    }
  }, [userLoading, user, navigate]);

  // 로딩 중이면 표시
  if (userLoading || mainLoading) return <div>Loading...</div>;

  const ongoingStudyList: MyStudyList[] = mainData?.ongoingStudyList?.studies || [];
  const recruitingStudyList: SearchStudyList[] = mainData?.recruitingStudyList?.studies || [];

  return (
    <>
      <div className="fullWidthBlock">
        <div className="intro">
          <ol>
            <li><p style={{ fontSize: '5rem', paddingBottom: '1rem' }}>📋</p></li>
            <li>스터디를 혼자서도, 여럿이서도 기록하고 지속하도록 도와주는</li>
            <li>온라인 스터디 플랫폼 <strong>Keeply</strong></li>
            <li><br /></li>
            <li>간단하게 시작하고, 꾸준하게 남기세요</li>
          </ol>
        </div>
      </div>
      <div className="subtitleWrapper">
        <div className="subtitle">나의 진행 중인 스터디</div>
        <Link to={'/study/my-study'}><p>더보기 ＞</p></Link>
      </div>
      <div className="wrapperStyles">
        {!mainLoading && (
          ongoingStudyList.length === 0 ? (
            <p>진행 중인 스터디가 없습니다.</p>
          ) : (ongoingStudyList.map((study) => (
            <StudyStatus
              key={study.id}
              id={study.id}
              title={study.title}
              description={study.description}
              startDate={study.startDate}
              endDate={study.endDate}
              role={study.role}
              participantsMax={study.participantsMax}
            />
          )))
        )}
      </div>
      <div className="subtitleWrapper">
        <div className="subtitle">최근 올라온 스터디</div>
        <Link to={'/study/search'}><p>더보기 ＞</p></Link>
      </div>
      <div className="wrapperStyles">
        {!mainLoading && recruitingStudyList?.map((study) => (
          <StudySearch
            key={study.id}
            id={study.id}
            title={study.title}
            description={study.description}
            startDate={study.startDate}
            endDate={study.endDate}
            participantsNum={study.participantsNum}
            maxParticipants={study.participantsMax}
            recruitDeadline={study.recruitDeadline}
          />
        ))}
      </div>
    </>
  );
}

export default Home