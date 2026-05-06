export function BlossomDivider() {
  return (
    <div className="flex items-center justify-center gap-4 my-12">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#E8789A]/40" />
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-[#E8789A] opacity-60">
        <path
          d="M12 2C10 5 7 6 4 5C5 8 4 11 2 12C5 13 6 16 5 19C8 18 11 19 12 22C13 19 16 18 19 19C18 16 19 13 22 12C19 11 18 8 19 5C16 6 13 5 12 2Z"
          fill="currentColor"
        />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#E8789A]/40" />
    </div>
  );
}
