"use client";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

// quill uses document so it cant render on the server
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const modules = {
  toolbar: [
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "code-block"],
    ["clean"],
  ],
};

export default function Editor({
  value,
  onChange,
  placeholder,
  id,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  id?: string;
}) {
  return (
    <ReactQuill
      id={id}
      theme="snow"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      modules={modules}
    />
  );
}
