import './Card.css';
import { Link } from 'react-router-dom';

interface StudySearchProps {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  participantsNum: number;
  maxParticipants: number;
  recruitDeadline: string;
}

const StudySearch = ({ id, title, description, startDate, endDate, participantsNum, maxParticipants, recruitDeadline }: StudySearchProps) => {
  return (
    <Link to={`/study/group/${id}`}>
      <div className="card-container">
        <h2 className="card-title">{title}</h2>
        <p className="description">{description}</p>
        <p><strong>스터디 기간:</strong> {startDate} ~ {endDate}</p>
        <p><strong>참여 인원:</strong> {participantsNum}/{maxParticipants}명</p>
        <p><strong>모집 마감일:</strong> {recruitDeadline}</p>
      </div>
      </Link>)
}

export default StudySearch;