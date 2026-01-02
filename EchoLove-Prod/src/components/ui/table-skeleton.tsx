export const UsersSkeleton = () => (
  <div className="overflow-hidden rounded-xl">
    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
      <thead className="border-x border-t bg-neutral-50 dark:bg-neutral-800">
        <tr>
          {[
            "Avatar",
            "Username",
            "Email",
            "Name",
            "Tier",
            "Status",
            "Actions",
          ].map((_, i) => (
            <th
              key={i}
              className="px-6 py-3 text-left font-medium text-neutral-500 text-xs uppercase tracking-wider dark:text-neutral-400"
            >
              <div className="h-3 w-20 rounded bg-muted dark:bg-neutral-700" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-700 dark:bg-neutral-900">
        {Array.from({ length: 6 }).map((_, i) => (
          <tr key={i}>
            {Array.from({ length: 7 }).map((_, j) => (
              <td key={j} className="border px-6 py-4 dark:border-neutral-700">
                <div className="h-4 w-full rounded bg-muted dark:bg-neutral-700" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
