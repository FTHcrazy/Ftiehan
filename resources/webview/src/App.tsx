import { createHashRouter, RouterProvider } from "react-router-dom";
import ReaderProvider from "@/context/readerContext";

import MainLayout from "@/layouts/MainLayout";

import Bookshelf from "@/pages/BookshelfPage";
import Toc from "@/pages/TocPage";
import Reader from "@/pages/ReaderPage";
import Settings from "@/pages/SettingsPage";

const router = createHashRouter([
  {
    path: "/",
    element: <MainLayout />,

    children: [
      {
        index: true,
        element: <Bookshelf />,
      },

      {
        path: "toc",
        element: <Toc />,
      },

      {
        path: "reader",
        element: <Reader />,
      },

      {
        path: "settings",
        element: <Settings />,
      },
    ],
  },
]);

export default function App() {
  return (
    <ReaderProvider>
      <RouterProvider router={router} />
    </ReaderProvider>
  );
}
