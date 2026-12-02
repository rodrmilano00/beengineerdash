export default function BeeMark({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" role="img" aria-label="beengineer">
      <path
        d="M12 2.4 20.35 7.2v9.6L12 21.6l-8.35-4.8V7.2z"
        stroke="var(--accent)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M12 8.4 14.8 10v3.2L12 14.8l-2.8-1.6V10z" fill="var(--accent)" />
      <path d="M8.2 5.6 9.6 6.4v1.5L8.2 8.7 6.8 7.9V6.4z" fill="var(--accent)" opacity=".55" />
      <path d="M15.8 5.6 17.2 6.4v1.5l-1.4.8-1.4-.8V6.4z" fill="var(--accent)" opacity=".55" />
    </svg>
  );
}
