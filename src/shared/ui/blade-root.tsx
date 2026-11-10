"use client";

import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ServerStyleSheet, StyleSheetManager, createGlobalStyle } from "styled-components";
import { BladeProvider } from "@razorpay/blade/components";
import { createTheme } from "@razorpay/blade/tokens";

/** Secura brand colour (owner decision, 29 Oct 2026). Blade derives the full palette. */
export const SECURA_BRAND_COLOR = "#A3E635";
const { theme: securaTheme } = createTheme({ brandColor: SECURA_BRAND_COLOR });

/**
 * Collects styled-components CSS during server render and injects it into
 * <head>, so Blade components arrive styled (no flash of unstyled content).
 */
function StyledComponentsRegistry({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  if (typeof window !== "undefined") return <>{children}</>;
  return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>;
}

const GlobalStyle = createGlobalStyle`
  body {
    font-family: ${({ theme }) => theme.typography.fonts.family.text};
    background: ${({ theme }) => theme.colors.surface.background.gray.moderate};
    color: ${({ theme }) => theme.colors.surface.text.gray.normal};
    /* Text never leaves its box (P6d): long words and URLs break anywhere, and
       flex children holding text can shrink. Same rule as globals.css. */
    overflow-wrap: anywhere;
  }

  /*
   * Blade's Link sizes its text box to width: max-content with centred text,
   * so long link text (page titles, fact sentences, names) can't wrap and
   * spills out of cards. Let it shrink and wrap, left-aligned. Relies on
   * Blade internals (data-blade-component="link", .content-container):
   * re-check on a Blade upgrade (docs/design.md §1).
   */
  [data-blade-component="link"] {
    max-width: 100%;
  }
  [data-blade-component="link"] .content-container {
    width: auto;
    max-width: 100%;
  }
  [data-blade-component="link"] .content-container > * {
    min-width: 0;
    text-align: start;
    overflow-wrap: anywhere;
  }
`;

/** App-wide Blade setup: Secura lime brand, dark only (docs/design.md). */
export function BladeRoot({ children }: { children: ReactNode }) {
  return (
    <StyledComponentsRegistry>
      <BladeProvider themeTokens={securaTheme} colorScheme="dark">
        <GlobalStyle />
        {children}
      </BladeProvider>
    </StyledComponentsRegistry>
  );
}
