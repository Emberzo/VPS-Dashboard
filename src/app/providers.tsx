"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

let client: QueryClient | undefined;

function getQueryClient() {
  if (!client) client = new QueryClient();
  return client;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster richColors theme="dark" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

