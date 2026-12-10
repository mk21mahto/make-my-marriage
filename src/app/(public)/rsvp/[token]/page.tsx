export default async function PublicRsvpPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <main className="p-6">RSVP page scaffold for token {token}</main>;
}
