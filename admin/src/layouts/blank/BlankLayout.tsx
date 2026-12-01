"use client";

import { ReactNode } from "react";
import ScrollToTop from "src/components/shared/ScrollToTop";

const BlankLayout = ({ children }: { children: ReactNode }) => (
  <>
    <ScrollToTop>{children}</ScrollToTop>
  </>
);

export default BlankLayout;
