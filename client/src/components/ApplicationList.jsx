import ApplicationCard from './ApplicationCard'

export default function ApplicationList({ applications, onStatusChange, onDelete }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {applications.map((application) => (
        <ApplicationCard
          key={application._id}
          application={application}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
