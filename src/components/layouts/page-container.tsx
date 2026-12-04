import React from "react";
import { ScrollArea } from "../ui/scroll-area";

export default function PageContainer({
  children,
  scrollable = true,
}: {
  children: React.ReactNode;
  scrollable?: boolean;
}) {
  return (
    <>
      {scrollable ? (
        <ScrollArea className="h-[calc(100dvh-52px)] bg-background">
          <div className="rise-group flex w-full min-w-0 flex-1 bg-background p-4 sm:p-8 [&>*]:min-w-0">
            {children}
          </div>
        </ScrollArea>
      ) : (
        <div className="rise-group flex w-full min-w-0 flex-1 bg-background p-4 sm:p-8 [&>*]:min-w-0">
          {children}
        </div>
      )}
    </>
  );
}
