import React, { useEffect, useRef } from 'react';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { defaultQuillFormats, defaultQuillModules } from '../utils/richText';

function registerPlainTextPasteMatcher(quill) {
  if (!quill || quill.__trongconPasteMatcher) return;
  const Delta = Quill.import('delta');

  quill.clipboard.addMatcher(Node.TEXT_NODE, (node, delta) => {
    const text = node.data;
    if (!text || !/\r?\n/.test(text)) {
      return delta;
    }

    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const next = new Delta();
    lines.forEach((line, index) => {
      if (index > 0) {
        next.insert('\n');
      }
      if (line) {
        next.insert(line);
      }
    });
    return next;
  });

  quill.__trongconPasteMatcher = true;
}

export default function RichTextEditor({
  value,
  onChange,
  modules = defaultQuillModules,
  formats = defaultQuillFormats,
  placeholder,
  minHeight = 220,
  ...rest
}) {
  const quillRef = useRef(null);

  useEffect(() => {
    const quill = quillRef.current?.getEditor?.();
    registerPlainTextPasteMatcher(quill);
  }, []);

  const handleChange = (content) => {
    onChange?.(content === '<p><br></p>' ? '' : content);
  };

  return (
    <div className="trongcon-quill-editor" style={{ '--quill-min-height': `${minHeight}px` }}>
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value || ''}
        onChange={handleChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        {...rest}
      />
    </div>
  );
}
