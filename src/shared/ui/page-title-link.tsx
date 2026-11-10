"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import { ExternalLinkIcon, Text, Tooltip, TooltipInteractiveWrapper } from "@razorpay/blade/components";
import { internalSourceLabel } from "./words";

type Size = "xsmall" | "small" | "medium";

/**
 * Two lines at most, then an ellipsis (CSS line-clamp). `min-width: 0` and
 * `overflow-wrap: anywhere` let it shrink inside flex rows next to chips and
 * buttons, so a long title never runs past its card (P6d).
 */
const Clamp = styled.span`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
`;

const Anchor = styled.a`
  display: block;
  min-width: 0;
  max-width: 100%;
  text-decoration: none;
  color: inherit;
  position: relative;
  border-radius: ${({ theme }) => theme.border.radius.small}px;

  &:hover span {
    text-decoration: underline;
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.surface.border.primary.normal};
    outline-offset: 2px;
  }
`;

/** Title and the new-tab icon side by side; the title shrinks, the icon never does. */
const Row = styled.span`
  display: flex;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
`;

const IconSlot = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  padding-top: 2px;
`;

/** Visually hidden, read by screen readers (the full title). */
const ScreenReaderOnly = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

/**
 * A saved page's title as a link that never leaves its box: at most two
 * lines with an ellipsis, the full title in a tooltip and for screen readers.
 * - `href` given → internal link (e.g. `/pages/<id>`), client-side navigation.
 * - otherwise → the page's web address in a new tab.
 * Internal sources (`secura://…`: pasted text, files, team notes) have no web
 * address: without `href` they show their plain label ("Our team's note") as text.
 */
export function PageTitleLink({ title, url, href, size = "small" }: { title: string; url: string; href?: string; size?: Size }) {
  const router = useRouter();
  const internal = internalSourceLabel(url);
  const base = title.trim();
  // Internal sources: "<title> (Our team's note)", or just the label.
  const shown = internal ? (base && base !== internal ? `${base} (${internal})` : internal) : base || url;

  const visible = (
    <Text as="span" size={size} color={href || !internal ? "interactive.text.primary.normal" : "surface.text.gray.normal"}>
      {shown}
    </Text>
  );

  if (!href && internal) {
    // Nothing to open: the label as plain text, still clamped.
    return (
      <Tooltip content={shown}>
        <TooltipInteractiveWrapper>
          <Clamp>{visible}</Clamp>
        </TooltipInteractiveWrapper>
      </Tooltip>
    );
  }

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!href) return; // external: the browser opens a new tab
    e.stopPropagation(); // a link inside a clickable row navigates once
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    router.push(href);
  }

  const external = !href;
  return (
    <Tooltip content={shown}>
      <Anchor
        href={href ?? url}
        onClick={onClick}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        <Row aria-hidden>
          <Clamp>{visible}</Clamp>
          {external && (
            <IconSlot>
              <ExternalLinkIcon size="small" color="surface.icon.gray.muted" />
            </IconSlot>
          )}
        </Row>
        <ScreenReaderOnly>{external ? `${shown} (opens in a new tab)` : shown}</ScreenReaderOnly>
      </Anchor>
    </Tooltip>
  );
}
