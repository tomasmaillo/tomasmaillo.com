import { posts, type ArticleSlug } from './Articles/posts'

type Props = { slug: ArticleSlug; children?: never } | { slug?: never; children: React.ReactNode }

export default function PostTitle({ children, slug }: Props) {
  const title = <h1 className="my-4 font-sans text-3xl">{slug ? posts[slug].title : children}</h1>
  return slug ? <header>{title}</header> : title
}
