"use client";

import { motion } from "framer-motion";

/** Every 100 rupees of an artist's sale, drawn to scale. */
export default function ArtistShare() {
  return (
    <div role="img" aria-label="Of every ₹100, ₹70 goes to the artist and ₹30 to Artace Studio" className="flex h-[150px] overflow-hidden rounded-[4px] md:h-[230px]">
      <motion.div
        initial={{ width: "30%" }}
        whileInView={{ width: "70%" }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-end overflow-hidden whitespace-nowrap bg-[#ffb238] p-4 text-[#0f1a45] md:p-7"
      >
        <span className="font-display text-[54px] leading-none md:text-[104px]">₹70</span>
        <span className="mt-1 text-[16px] font-semibold md:text-[19px]">to the artist</span>
      </motion.div>
      <div className="flex min-w-0 flex-1 flex-col justify-end overflow-hidden bg-white/15 p-4 md:p-7">
        <span className="font-display text-[30px] leading-none md:text-[52px]">₹30</span>
        <span className="mt-1 text-[15px] leading-tight md:text-[19px]">to run the studio</span>
      </div>
    </div>
  );
}
