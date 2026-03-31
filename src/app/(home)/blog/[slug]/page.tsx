import { Metadata } from "next";
import { BlogSlugView } from "@/modules/blog/ui/views/blog-slug-view";
import { getQueryClient } from "@/trpc/server";
import { trpc } from "@/trpc/server";
import { HydrationBoundary } from "@tanstack/react-query";
import { dehydrate } from "@tanstack/react-query";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

type Props = {
  params: { slug: string };
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const decodedSlug = decodeURIComponent(params.slug);
  const queryClient = getQueryClient();

  try {
    const data = await queryClient.fetchQuery(
      trpc.blog.getOne.queryOptions({ slug: decodedSlug })
    );

    return {
      title: data?.title ?? "Blog",
      description: data?.description ?? "Blog post",
    };
  } catch (error) {
    // Prevent build failure during prerender
    return {
      title: "Blog",
      description: "Blog post",
    };
  }
}

export default async function Page({ params }: Props) {
  const decodedSlug = decodeURIComponent(params.slug);
  const queryClient = getQueryClient();

  try {
    await queryClient.fetchQuery(
      trpc.blog.getOne.queryOptions({ slug: decodedSlug })
    );
  } catch (error) {
    // Prevent prerender crash
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<p>Loading...</p>}>
        <ErrorBoundary fallback={<p>Error</p>}>
          <BlogSlugView slug={decodedSlug} />
        </ErrorBoundary>
      </Suspense>
    </HydrationBoundary>
  );
}