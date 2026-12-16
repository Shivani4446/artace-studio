import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllArtists } from '@/lib/artists/directory';
import ArtistAvatar from '@/components/artists/ArtistAvatar';
import { inter } from '@/lib/fonts';

// Up to two rows of six on the homepage; "See all" links to the full directory. The
// homepage is statically built, so this strip refreshes on each deploy —
// /artists itself updates within 5 minutes.
const MAX_HOMEPAGE_ARTISTS = 12;

const ShopByArtist = async () => {
  const artists = (await getAllArtists()).slice(0, MAX_HOMEPAGE_ARTISTS);
  return (
    <section className={`bg-[#FAF9F6] py-20 ${inter.variable}`}>
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12">
        
        {/* Header */}
        <div className="mb-12 flex flex-col items-start gap-4 md:mb-16 md:flex-row md:items-center md:justify-between">
          <h2 className="font-playfair text-3xl md:text-5xl text-[#2C2C2C] tracking-wide">
            Shop By Artist
          </h2>
          
          <Link 
            href="/artists" 
            className="group flex items-center gap-2 font-inter text-[#4A4846] text-sm font-medium border-b border-[#4A4846] pb-0.5 hover:text-black hover:border-black transition-colors"
          >
            SEE ALL
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Artists Grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 align-top sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-8">
          {artists.map((artist) => (
            <Link
              key={artist.slug}
              href={`/artists/${artist.slug}`}
              className="flex flex-col items-center text-center group"
            >

              {/* Image Container */}
              <div className="relative mb-4 h-28 w-28 shrink-0 overflow-hidden rounded-full bg-gray-200 ring-1 ring-black/5 transition-shadow duration-500 group-hover:shadow-[0_14px_30px_-12px_rgba(0,0,0,0.35)] md:mb-5 md:h-36 md:w-36">
                <ArtistAvatar
                  name={artist.name}
                  image={artist.image}
                  className="transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 112px, 144px"
                />
              </div>

              {/* Artist Info */}
              <div className="flex w-full flex-col items-center gap-1">
                <h3 className="font-playfair text-lg text-[#2C2C2C] leading-snug md:text-xl">
                  {artist.name}
                </h3>
                <span className="hidden line-clamp-2 min-h-[2.5rem] font-inter text-sm leading-snug font-normal text-[#666666] md:block md:min-h-[2.75rem] md:text-[15px]">
                  {artist.tagline}
                </span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ShopByArtist;
