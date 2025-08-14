import React from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchUser } from "../api/user";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { data: user, isLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: fetchUser,
    retry: false, // 로그인 실패 시 재시도 방지
  });

  if (isLoading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/login" replace />; // 로그인 안 된 상태 → 로그인 페이지로

  return <>{children}</>; // 로그인 되어 있으면 자식 컴포넌트 렌더링
}