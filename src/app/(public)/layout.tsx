
// This layout can be used to wrap public-facing pages, e.g. with a minimal navbar
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main>{children}</main>;
}
