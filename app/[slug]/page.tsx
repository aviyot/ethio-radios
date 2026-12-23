import type { Metadata } from "next";
import { notFound } from "next/navigation";

import AudioPlayer from "../components/AudioPlayer";
import { radioSrcs } from "../data/radio_list";
import { PageParams } from "../types";

export async function generateStaticParams() {
  return radioSrcs.map((radio) => ({
    slug: radio.id,
  }));
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { slug } = await params;
  const radio = radioSrcs.find((val) => val.id === slug);

  if (!radio) {
    return {
      title: "Station Not Found",
    };
  }

  const description = `Listen live to ${radio.name} online on Ethiopia Radios.`;

  return {
    title: radio.name,
    description,
    openGraph: {
      title: `${radio.name} | Ethiopia Radios`,
      description,
      type: "website",
    },
  };
}

export default async function Page({ params }: PageParams) {
  const { slug } = await params;
  const index = radioSrcs.findIndex((val) => val.id === slug);

  if (index === -1) {
    notFound();
  }

  const radio = radioSrcs[index];
  const prev = radioSrcs[(index - 1 + radioSrcs.length) % radioSrcs.length];
  const next = radioSrcs[(index + 1) % radioSrcs.length];

  return (
    <AudioPlayer
      id={radio.id}
      name={radio.name}
      src={radio.src}
      contact={radio.contact}
      icon={radio.icon}
      prevStation={{ id: prev.id, name: prev.name }}
      nextStation={{ id: next.id, name: next.name }}
    />
  );
}
