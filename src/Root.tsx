import React from "react";
import { Composition } from "remotion";
import { Episode } from "./Episode";
import { EPISODES } from "./data";
import { Long, Thumb } from "./game/Long";
import { GAMES } from "./game/data";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODES.map((ep: any) => (
        <Composition
          key={ep.id}
          id={`${ep.id}-${ep.name}`}
          component={Episode as any}
          durationInFrames={Math.ceil(ep.total * 30)}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ ep }}
        />
      ))}
      {GAMES.map((g: any) => (
        <React.Fragment key={g.id}>
          <Composition id={`${g.id}-${g.name}`} component={Long as any} durationInFrames={Math.ceil(g.total * 30)} fps={30} width={1920} height={1080} defaultProps={{ g }} />
          <Composition id={`thumb-${g.id}`} component={Thumb as any} durationInFrames={60} fps={30} width={1280} height={720} defaultProps={{ g }} />
        </React.Fragment>
      ))}
    </>
  );
};
