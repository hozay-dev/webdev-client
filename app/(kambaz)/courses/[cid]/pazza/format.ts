import DOMPurify from "dompurify";

// quill saves every space as &nbsp; and then a long line wont wrap
// only call these in the browser, on the server dompurify has no sanitize
export const cleanHtml = (html: string) => {
  return DOMPurify.sanitize(html.replace(/&nbsp;/g, " "));
};

export const plainText = (html: string) => {
  const div = document.createElement("div");
  div.innerHTML = cleanHtml(html).replace(/</g, " <");
  return (div.textContent || "").trim();
};

export const when = (date: string) => {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

// the page has no list or link styles so html from the editor needs these
export const HTML_STYLE =
  "break-words [&_a]:text-[#3e7aab] [&_a]:underline [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6 [&_p]:mb-2 [&_pre]:mb-2 [&_pre]:rounded [&_pre]:bg-neutral-100 [&_pre]:p-2 [&_pre]:whitespace-pre-wrap";

// someone who just signed up has no first or last name yet
export const nameOf = (user: { firstName: string; lastName: string; username: string }) => {
  const name = ((user.firstName || "") + " " + (user.lastName || "")).trim();
  return name === "" ? user.username : name;
};
