import type { Metadata } from 'next';
import { cache } from 'react';
import { getPostBySlug, listPostSlugs } from '@/lib/posts';
import GiscusComments from '@/components/GiscusComments';

type Props = { params: Promise<{ slug: string }> };

const getPost = cache(getPostBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  const images = post.image ? [post.image] : [];
  return {
    title: post.title,
    description: post.summary ?? null,
    openGraph: { type: 'article', title: post.title, images },
    twitter: {
      card: post.image ? 'summary_large_image' : 'summary',
      title: post.title,
      images,
    },
  };
}

export async function generateStaticParams() {
  const slugs = await listPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return null;
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ marginBottom: '1rem' }}>{post.title}</h1>
      <article dangerouslySetInnerHTML={{ __html: post.html }} />
      <GiscusComments />
    </main>
  );
}

