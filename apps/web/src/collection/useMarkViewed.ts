import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

interface ViewableItem {
  id: string;
  isNew: boolean;
}

export function useMarkViewed<Item extends ViewableItem>(
  collection: "jobs" | "applications",
  { id, isNew }: Item,
  markViewed: (id: string) => Promise<void>,
) {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => markViewed(id),
    onSuccess: () => {
      queryClient.setQueryData<Item>(
        [collection, "detail", id],
        (item) => item && { ...item, isNew: false },
      );
      return queryClient.invalidateQueries({ queryKey: [collection, "list"] });
    },
  });

  useEffect(() => {
    if (isNew) mutate();
  }, [isNew, mutate]);
}
