# Security and release checklist

The static website serves public HTML, CSS, an SVG mark, JavaScript and synthetic JSON. No account, upload, external AI call, API token, analytics script or application database is needed. A hosting provider can still process normal request metadata. Coordinates are used in memory in the browser.

The build is trusted. Review the export, dependencies and generated assets together. Serve only dist. Do not serve the source or a directory containing secrets. A same-origin content policy restricts assets and connections. Coordinate bounds and finite-number checks protect the user interface. Keep displayed text separate from SVG geometry. Treat any new source of model files or user data as a change to this design.

Before release, run the README checks, inspect dependency advisories, scan the staged files and author metadata, and review spacing, focus, contrast and controls. In a signed-out browser check the example, both model views, resets, challenge feedback, both navigation directions and failed model loading. Recheck live links and device layouts after deployment.

For an incident, restrict access to the site, preserve evidence privately, remove the issue, rebuild and retest. Restore a verified previous version or withdraw the first release. Rotate exposed credentials immediately if applicable. Report sensitive issues privately to the maintainer rather than including secrets in public tickets.
