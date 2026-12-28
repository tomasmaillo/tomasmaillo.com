import FooterGallery from '@/components/Drawing/FooterGallery'
import DitheredAurora from '@/components/DitheredAurora'
import HomeSections from '@/components/HomeSections'
import SiteFrame from '@/components/SiteFrame'
import StickyLinks from '@/components/StickyLinks'

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <SiteFrame className="rounded-b-3xl shadow-xl">
        <div className="flex flex-col gap-16">
          <StickyLinks />
          <header className="relative isolate -mx-4 px-4">
            <DitheredAurora />
            <div className="relative z-10 flex flex-col gap-2">
              <h1 className="mt-4 mb-2 pr-40 font-editorialNew text-3xl">
                Tomas Maillo
              </h1>
              <p className="text-muted text-sm">
                Software engineer making thoughtful and useful products.
                <br />
                A collection of projects, writing and lessons picked up along the way.
              </p>
            </div>
          </header>
          <HomeSections>{children}</HomeSections>
        </div>
      </SiteFrame>
      <FooterGallery />
    </>
  )
}
