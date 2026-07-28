/** Utility route — kept out of search results. The page itself is a client
 * component, so the noindex directive lives here in a server layout. */
export const metadata = {
  robots: { index: false, follow: false },
};

export default function UnsubscribeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
