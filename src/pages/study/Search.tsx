import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSearchStudy } from '../../api/page';
import StudySearch from "../../components/study-card/StudySearch";
import PaginationComponent from "../../components/pagination/Pagination";
import './Search.css'

interface Study {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  participantsNum: number;
  participantsMax: number;
  recruitDeadline: string;
  createdAt: string;
}

function Search() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const queryParam = searchParams.get('query') || '';
  const statusParam = searchParams.get('status') || 'all';
  const pageParam = parseInt(searchParams.get('page') || '1');
  const blockSize = 3;

  // 사용자가 입력하는 쿼리 값
  const [inputQuery, setInputQuery] = useState(queryParam);
  const [inputStatus, setInputStatus] = useState(statusParam);

  const { data: studyData, isLoading, isError } = useQuery({
    queryKey: ['searchStudy', pageParam, queryParam, statusParam],
    queryFn: () => getSearchStudy(pageParam, queryParam, statusParam),
    refetchOnWindowFocus: false,
    retry: false
  });

  const studies: Study[] = studyData?.searchStudyPageData?.studies || [];
  const totalPages: number = parseInt(studyData?.searchStudyPageData?.totalPages || '1');

  // 사용자가 검색 버튼 누르면 URL 변경하여 페이지 1부터 검색
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/study/search?query=${inputQuery}&status=${inputStatus}&page=1`);
  };

  // 현재 검색어 유지한 채 사용자가 페이지번호 URL 변경
  const movePage = (page: number) => {
    navigate(`/study/search?query=${queryParam}&status=${inputStatus}&page=${page}`);
  };

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>데이터를 불러오는 중 오류가 발생했습니다.</div>;

  return (
    <>
      <div className="title">스터디 찾기</div>
      <div>
        <form onSubmit={handleSearch}>
          <div className="searchStatus">
            <label>
              <input
                type="radio"
                name="searchStatus"
                value="all"
                onChange={(e) => setInputStatus(e.target.value)}
                checked={inputStatus === "all"}
              />
              전체
            </label>
            <label>
              <input
                type="radio"
                name="searchStatus"
                value="recruiting"
                onChange={(e) => setInputStatus(e.target.value)}
                checked={inputStatus === "recruiting"}
              />
              모집중
            </label>
            <label>
              <input
                type="radio"
                name="searchStatus"
                value="closed"
                onChange={(e) => setInputStatus(e.target.value)}
                checked={inputStatus === "closed"}
              />
              모집완료
            </label>
            <label>
              <input
                type="radio"
                name="searchStatus"
                value="completed"
                onChange={(e) => setInputStatus(e.target.value)}
                checked={inputStatus === "completed"}
              />
              스터디 완료
            </label>
          </div>
          <div className="searchBar">
            <input
              className="searchInput"
              type="text"
              placeholder="검색어를 입력하세요"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
            />
            <button className="searchButton">검색</button>
          </div>
        </form>
      </div>
      <div className="wrapperStyles">
        {studies.map((study) => (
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
      <PaginationComponent
        currentPage={pageParam}
        totalPages={totalPages}
        blockSize={blockSize}
        onPageChange={movePage} />
    </>)
}

export default Search
