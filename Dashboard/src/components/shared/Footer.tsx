const Footer = () => {
  return (
    <div className="mt-20 pt-8">
      <footer className="border-t-4 border-ink pt-4 text-sm sm:flex sm:items-center sm:justify-between sm:gap-6">
        <p className="font-semibold">
          <span lang="sa" className="font-display text-lg leading-none">
            त्वष्टा
          </span>{' '}
          Tvashta
        </p>

        <p className="mt-2 sm:mt-0">© {new Date().getFullYear()} Tvashta</p>
      </footer>
    </div>
  )
}

export default Footer
