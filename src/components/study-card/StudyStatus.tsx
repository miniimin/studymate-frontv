import './Card.css';
import { Link } from 'react-router-dom';

interface StudyStatusProps {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  role: string;
  participantsMax: number;
}


const StudyStatus = ({ id, title, description, startDate, endDate, role, participantsMax }: StudyStatusProps) => {
  const isLeader = role === 'LEADER';
  const splitStartDate = startDate.split('T')[0];
  const splitEndDate = endDate.split('T')[0];
  const status = splitEndDate >= new Date().toISOString().split('T')[0] ? '진행 중' : '완료';

  return (
    <Link to={`/study/group/${id}`}>
      <div className="card-container">
        <h2 className="card-title">{title}</h2>
        <p className="description">{description}</p>
        <p><strong>스터디 기간</strong> {splitStartDate} ~ {splitEndDate} </p>
        <div className="statusRow">
          <span className={`statusBadge 
          ${status === '진행 중' ? 'inProgress' : ''} 
          ${status === '완료' ? 'completed' : ''}`}>
            {status}
          </span>
          {participantsMax === 1
            ? (<span className="soloBadge">1인 스터디</span>)
            : isLeader
            && <span className="leaderBadge">방장</span>
              /*<span className={styles.participantBadge}>멤버</span>*/}
        </div>
      </div>
    </Link>)
}

export default StudyStatus;