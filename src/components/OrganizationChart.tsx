import {
  organizationData,
  showCreatedAt,
  createdAt,
  type OrgNode,
} from "../data/organization";
import "./OrganizationChart.css";

interface TreeNode {
  node: OrgNode;
  children: TreeNode[];
}

function buildTreeMap(data: OrgNode[]): Map<number, TreeNode> {
  const map = new Map<number, TreeNode>();
  for (const node of data) {
    map.set(node.key, { node, children: [] });
  }
  for (const node of data) {
    if (node.parent !== null) {
      const parent = map.get(node.parent);
      const child = map.get(node.key);
      if (parent && child) {
        parent.children.push(child);
      }
    }
  }
  return map;
}

function Box({
  title,
  variant = "default",
}: {
  title: string;
  variant?: "default" | "executive" | "department";
}) {
  return (
    <div
      className={`organization-chart-box organization-chart-box--${variant}`}
    >
      {title.split("\n").map((line, i) => (
        <div key={i} className="organization-chart-box__line">
          {line}
        </div>
      ))}
    </div>
  );
}

function CascadeItem({ tree, isLast }: { tree: TreeNode; isLast: boolean }) {
  const hasChildren = tree.children.length > 0;
  return (
    <div className={`cascade-item ${isLast ? "cascade-item--last" : ""}`}>
      <div className="cascade-row">
        <div className="cascade-connector">
          {!isLast && <div className="cascade-connector__v-bottom" />}
        </div>
        <Box title={tree.node.title} />
      </div>
      {hasChildren && (
        <div className="cascade-sub-wrapper">
          {!isLast && <div className="cascade-continuation" />}
          <div className="cascade-sub-block">
            <div className="cascade-sub-trunk" />
            <div className="cascade-sub">
              <Cascade nodes={tree.children} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Cascade({ nodes }: { nodes: TreeNode[] }) {
  return (
    <div className="cascade">
      {nodes.map((child, idx) => (
        <CascadeItem
          key={child.node.key}
          tree={child}
          isLast={idx === nodes.length - 1}
        />
      ))}
    </div>
  );
}

function ExecutiveColumn({
  tree,
  isFirst,
  isLast,
}: {
  tree: TreeNode;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div className="organization-chart-top__exec-col">
      <div className="organization-chart-top__exec-bus-row">
        <div
          className={`organization-chart-top__exec-bus-half ${isFirst ? "is-transparent" : ""}`}
        />
        <div
          className={`organization-chart-top__exec-bus-half ${isLast ? "is-transparent" : ""}`}
        />
      </div>
      <div className="organization-chart-top__exec-drop" />
      <Box title={tree.node.title} variant="executive" />
    </div>
  );
}

function DepartmentColumn({
  tree,
  isFirst,
  isLast,
}: {
  tree: TreeNode;
  isFirst: boolean;
  isLast: boolean;
}) {
  const hasChildren = tree.children.length > 0;
  return (
    <div className="dept-col">
      <div className="dept-bus-row">
        <div
          className={`dept-bus-half ${isFirst ? "is-transparent" : ""}`}
        />
        <div
          className={`dept-bus-half ${isLast ? "is-transparent" : ""}`}
        />
      </div>
      <div className="dept-drop-line" />
      <Box title={tree.node.title} variant="department" />
      {hasChildren && (
        <>
          <div className="dept-trunk" />
          <div className="dept-cascade-wrap">
            <Cascade nodes={tree.children} />
          </div>
        </>
      )}
    </div>
  );
}

export function OrganizationChart() {
  const treeMap = buildTreeMap(organizationData);
  const root = organizationData.find((n) => n.parent === null);
  if (!root) {
    return (
      <div className="organization-chart-root">ルートノードが見つかりません</div>
    );
  }
  const rootTree = treeMap.get(root.key)!;
  const executives = rootTree.children.filter(
    (c) => c.node.type === "executive",
  );
  const departments = rootTree.children.filter(
    (c) => c.node.type !== "executive",
  );

  return (
    <div className="organization-chart-root">
      {showCreatedAt && createdAt && (
        <div className="organization-chart-meta">作成日: {createdAt}</div>
      )}
      <div className="organization-chart">
        <div className="organization-chart-top">
          <Box title={rootTree.node.title} variant="executive" />
          {executives.length > 0 && (
            <>
              <div className="organization-chart-top__v-line" />
              <div className="organization-chart-top__exec-row">
                {executives.map((exec, idx) => (
                  <ExecutiveColumn
                    key={exec.node.key}
                    tree={exec}
                    isFirst={idx === 0}
                    isLast={idx === executives.length - 1}
                  />
                ))}
              </div>
              <div className="organization-chart-top__v-line" />
            </>
          )}
        </div>
        <div className="dept-row">
          {departments.map((dept, idx) => (
            <DepartmentColumn
              key={dept.node.key}
              tree={dept}
              isFirst={idx === 0}
              isLast={idx === departments.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
