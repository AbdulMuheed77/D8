type StudentAccountBadgeProps = {
  fullName?: string | null;
  connected: boolean;
};

export function StudentAccountBadge({ fullName, connected }: StudentAccountBadgeProps) {
  const name = connected ? fullName?.trim() || "Student" : "Student preview";
  const initial = name.slice(0, 1).toUpperCase() || "S";

  return (
    <div className="sidebar-profile">
      <span className="student-avatar">{initial}</span>
      <span>
        <strong>{name}</strong>
        <small>{connected ? "Student account" : "Demo dashboard"}</small>
      </span>
    </div>
  );
}
