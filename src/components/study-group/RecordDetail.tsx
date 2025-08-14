import React, { useState } from 'react';
import { modifyRecord, submitComment, modifyComment } from '../../api/study';
import './RecordDetail.css';

interface StudyComment {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
}

interface RecordList {
  id: number;
  authorName: string;
  title: string;
  createdAt: string;
  content?: string;
  comments?: [];
}

interface RecordDetailProps {
  recordId: number;
  isAuthor: boolean;
  title: string;
  content: string;
  comments: StudyComment[];
  user: { nickname: string } | null;
  onCommentSubmit: (recordId: number) => void;
  onRecordModify: (updatedRecord: RecordList) => void;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString([], {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const RecordDetail = ({
  recordId,
  isAuthor,
  title,
  content,
  comments,
  user,
  onCommentSubmit,
  onRecordModify
}: RecordDetailProps) => {

  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedContent, setEditedContent] = useState('');

  const [newCommentContent, setNewCommentContent] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editedCommentContent, setEditedCommentContent] = useState('');

  const handleRecordEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedContent.trim() || !editedTitle.trim()) return;
    const res = await modifyRecord(recordId, {
      title: editedTitle,
      content: editedContent
    });
    setIsEditingRecord(false);
    onRecordModify(res.data);
  }

  const handleNewCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;
    await submitComment(recordId, newCommentContent);
    setNewCommentContent('');
    onCommentSubmit(recordId);
  };

  const handleEditedCommentSubmit = async () => {
    if (!editedCommentContent.trim()) return;
    try {
      if (editingCommentId == null) return;
      await modifyComment(editingCommentId, editedCommentContent);
      setEditingCommentId(null);
      setEditedCommentContent('');
      onCommentSubmit(recordId);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="recordBody">
      {isEditingRecord ? (
        <form onSubmit={handleRecordEditSubmit} className="modifyForm">
          <h4>수정하기</h4>
          <p className="label">제목</p>
          <input
            className="input"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
          />
          <p className="label">내용</p>
          <textarea
            className="textarea"
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
          />
          <div className="buttonGroup">
            <button className="modifyButton">저장</button>
            <button type="button"
              className="modifyButton"
              onClick={() => setIsEditingRecord(false)}>
              취소
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="recordContent">{content}</div>
          {isAuthor &&
            <div className="buttonGroup">
              <button className="modifyButton"
                onClick={() => {
                  setIsEditingRecord(true);
                  setEditedTitle(title);
                  setEditedContent(content);
                }}>
                수정
              </button>
            </div>}
        </>
      )
      }
      <h4>💬 댓글</h4>
      {comments.map((c) => (
        <div key={c.id} className="commentBody">
          <span>{c.authorName}</span>
          {editingCommentId === c.id ? (
            <textarea className="commentInput"
              value={editedCommentContent}
              onChange={(e) =>
                setEditedCommentContent(e.target.value)} />
          ) : (
            <>
              <span>{c.content}</span>
              <span>{formatDate(c.createdAt)}</span>
            </>
          )}
          <div className="commentButtonGroup">
            {user?.nickname === c.authorName && (
              editingCommentId === c.id ? (
                <>
                  <button className="modifyButton"
                    onClick={() =>
                      handleEditedCommentSubmit()}
                  >저장
                  </button>
                  <button className="modifyButton"
                    onClick={() => {
                      setEditingCommentId(null);
                      setEditedCommentContent('');
                    }}
                  >취소
                  </button>
                </>
              ) : (
                <button className="modifyButton"
                  onClick={() => {
                    setEditingCommentId(c.id);
                    setEditedCommentContent(c.content);
                  }}
                >수정
                </button>
              )
            )}
          </div>
        </div>
      )
      )}
      <form onSubmit={handleNewCommentSubmit} className="commentForm">
        <textarea
          placeholder="댓글 입력"
          className="commentInput"
          value={newCommentContent}
          onChange={(e) => setNewCommentContent(e.target.value)}
        />
        <button type="submit" className="commentButton">등록</button>
      </form>
    </div >
  );
}

export default RecordDetail;