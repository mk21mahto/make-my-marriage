export default async function PublicWeddingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <main className="p-6">Public wedding website: {slug}</main>;
}
