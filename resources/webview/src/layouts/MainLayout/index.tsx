import { Outlet } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "@/components/Loading";
import {
  READER_NAV_EVENT,
  READER_LOADING_EVENT,
  type ReaderNavDetail,
  type ReaderLoadingDetail,
} from "@/events/readerEvents";
import "./index.scss";

import { useMainListener } from "@/hooks/useMainListener";

export default function MainLayout() {
  const navigate = useNavigate();
  const globalMaskRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  useMainListener(globalMaskRef);
  useEffect(() => {
    const handleNav = (event: Event) => {
      const detail = (event as CustomEvent<ReaderNavDetail>).detail;
      navigate(detail.navTo);
    };

    const handleLoading = (event: Event) => {
      const detail = (event as CustomEvent<ReaderLoadingDetail>).detail;
      setLoading(detail.loading);
    };

    window.addEventListener(READER_NAV_EVENT, handleNav);
    window.addEventListener(READER_LOADING_EVENT, handleLoading);

    return () => {
      window.removeEventListener(READER_NAV_EVENT, handleNav);
      window.removeEventListener(READER_LOADING_EVENT, handleLoading);
    };
  }, []);
  return (
    <div className="layout">
      <div id="globalMask" ref={globalMaskRef}></div>
      {loading && <Loading />}
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}
