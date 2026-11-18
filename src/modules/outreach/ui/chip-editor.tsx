"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { segments, token, variableLabel } from "../rules/playbook";
import s from "./outreach.module.css";

/**
 * A plain-text editor where variables show as blue chips with plain names
 * (V7_Playbook: "never braces on screen"). Stored text keeps `{{key}}` tokens.
 */
export type ChipEditorHandle = { insertVariable: (key: string) => void };

function chipNode(key: string): HTMLSpanElement {
  const el = document.createElement("span");
  el.className = s.chip ?? "";
  el.contentEditable = "false";
  el.dataset.var = key;
  el.textContent = variableLabel(key);
  return el;
}

function render(root: HTMLElement, text: string) {
  root.replaceChildren(...segments(text).map((seg) => (seg.kind === "text" ? document.createTextNode(seg.text) : chipNode(seg.key))));
}

function serialize(root: Node): string {
  let out = "";
  root.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) out += n.textContent ?? "";
    else if (n instanceof HTMLElement) {
      if (n.dataset.var) out += token(n.dataset.var);
      else if (n.tagName === "BR") out += "\n";
      else {
        // Browsers may wrap new lines in <div>/<p>.
        if (out && !out.endsWith("\n") && (n.tagName === "DIV" || n.tagName === "P")) out += "\n";
        out += serialize(n);
      }
    }
  });
  return out;
}

export const ChipEditor = forwardRef<
  ChipEditorHandle,
  { value: string; onChange: (v: string) => void; label: string; multiline?: boolean; id?: string }
>(function ChipEditor({ value, onChange, label, multiline = true, id }, ref) {
  const el = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const last = useRef<string | null>(null);

  // Re-render only when the value changes from outside (another step selected, a version loaded).
  useEffect(() => {
    if (el.current && value !== last.current) {
      render(el.current, value);
      last.current = value;
    }
  }, [value]);

  const emit = () => {
    if (!el.current) return;
    const v = serialize(el.current);
    last.current = v;
    onChange(multiline ? v : v.replace(/\n/g, " "));
  };
  const remember = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && el.current?.contains(sel.anchorNode)) range.current = sel.getRangeAt(0).cloneRange();
  };

  useImperativeHandle(ref, () => ({
    insertVariable(key: string) {
      const root = el.current;
      if (!root) return;
      const node = chipNode(key);
      const r = range.current && root.contains(range.current.startContainer) ? range.current : null;
      if (r) {
        r.deleteContents();
        r.insertNode(node);
        r.setStartAfter(node);
        r.collapse(true);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(r);
        range.current = r.cloneRange();
      } else {
        root.appendChild(node);
      }
      emit();
      root.focus();
    },
  }));

  return (
    <div
      id={id}
      ref={el}
      role="textbox"
      aria-label={label}
      aria-multiline={multiline}
      contentEditable
      suppressContentEditableWarning
      className={s.body}
      style={multiline ? undefined : { minHeight: 44, padding: "10px 12px" }}
      onInput={emit}
      onKeyUp={remember}
      onMouseUp={remember}
      onBlur={remember}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (multiline) document.execCommand("insertText", false, "\n");
        }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, multiline ? text : text.replace(/\s*\n\s*/g, " "));
      }}
    />
  );
});
