import rawData from "../../organization-data.json";

export interface OrgNode {
  key: number;
  parent: number | null;
  title: string;
  type?: "executive";
}

interface OrgData {
  showCreatedAt?: boolean;
  createdAt?: string;
  nodes: OrgNode[];
}

const data = rawData as OrgData;

export const organizationData: OrgNode[] = data.nodes;
export const showCreatedAt: boolean = data.showCreatedAt ?? false;
export const createdAt: string = data.createdAt ?? "";
