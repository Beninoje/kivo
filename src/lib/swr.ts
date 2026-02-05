import useSWR, { mutate } from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function usePlans() {
  const { data: plans, error } = useSWR("/api/plans", fetcher);
  return { plans, error };
}
