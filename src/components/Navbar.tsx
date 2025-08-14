import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchUser, logoutUser } from '../api/user';
import './Navbar.css';

const Navbar: React.FC = () => {
    const queryClient = useQueryClient();
    const { data: user} = useQuery({
        queryKey: ['currentUser'],
        queryFn: fetchUser,
        initialData: () => queryClient.getQueryData(['currentUser']),
        retry: false,
        refetchOnWindowFocus: false,
    });
    const [isMyMenuOpen, setIsMyMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await logoutUser();
            queryClient.removeQueries({ queryKey: ['currentUser'] });
            setIsMyMenuOpen(false);
            alert('로그아웃 성공');
            navigate('/login');
        } catch (err) {
            console.log(err);
        }
    }

    // 로그인 안 됐거나 에러일 때
    if (!user?.nickname) {
        return (
            <nav className="navbar">
                <div className="navbarInner">
                    <div className="left">
                        <div className="brand">
                            <a>키플리</a>
                        </div>
                    </div>
                    <ul className="navList">
                        <li className="navItem">
                            <Link to="/join">회원가입</Link>
                        </li>
                        <li className="navItem">
                            <Link to="/login">로그인</Link>
                        </li>
                    </ul>
                </div>
            </nav>
        );
    }

    // 로그인 된 경우
    return (
        <nav className="navbar">
            <div className="navbarInner">
                <div className="left">
                    <div className="brand">
                        <Link to="/">키플리</Link>
                    </div>
                    <ul className="navList">
                        <li className="navItem">
                            <Link to="/study/search">스터디찾기</Link>
                        </li>
                        <li className="navItem">
                            <Link to="/study/my-study">나의 스터디</Link>
                        </li>
                    </ul>
                </div>
                <ul className="navList">
                    <li
                        className="navItemDropDown"
                        onMouseEnter={() => setIsMyMenuOpen(true)}
                        onMouseLeave={() => setIsMyMenuOpen(false)}
                    >
                        <div className="userInfo">
                            <p>{user?.nickname}님</p>
                            <p>접속중</p>
                        </div>

                        {isMyMenuOpen && (
                            <ul className="dropDownMenu">
                                <li onClick={handleLogout}>로그아웃</li>
                            </ul>
                        )}
                    </li>
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;