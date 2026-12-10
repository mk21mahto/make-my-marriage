export default async function PublicUploadPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <main className="p-6">Photo upload page scaffold for token {token}</main>;
}
