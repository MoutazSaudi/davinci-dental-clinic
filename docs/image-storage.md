# Image upload delivery

Images are written to `<process.cwd()>/public/uploads` by the authenticated
`POST /api/admin/upload` route and retain their `/uploads/<timestamp>-<name>`
URLs. `src/lib/services/image-storage.ts` resolves this same directory for
both upload and runtime GET/HEAD delivery. No image or video files are moved.

For the reported URL, the upload destination in the committed route is exactly
`<runtime process.cwd()>/public/uploads/1795075085375-Dourleem-Interlocking-Ribbon-Logo-1-.png`.
The absolute prefix depends on the running process; it cannot be established
from HTTP headers or this checkout. The recent video commits changed neither
the image upload route nor `next.config.ts`/middleware. Images did not share
the video path utility: videos resolve `VIDEO_UPLOAD_DIR` (normally
`<runtime process.cwd()>/uploads/videos`) and use `/media/videos` delivery.

Before the runtime route, `/uploads/<filename>` depended on Next's static
resolver rooted at `<Next.js project directory>/public`, not a separate image
storage setting. The checked-in `next start` script uses the current project
directory by default. A production launcher that supplies a different project
directory could make that root differ from the upload process's working
directory; the actual startup command is not available here to verify that.

Next.js production static serving indexes `public` at server startup. Files
created afterward are absent from that index, even though the upload returns
201. `/uploads/[filename]` reads uploaded files at request time, so a restart
is unnecessary after an upload. It accepts only flat uploader-generated names,
refuses symbolic links and directories, sets MIME/security headers, and returns
404 for missing files without exposing server paths. Existing static images
remain accessible. Video storage and `/media/videos` are independent and unchanged.

## Production verification

The repository documents `pnpm build` / `pnpm start` on a VPS. Compose defines
only PostgreSQL; there is no app Dockerfile, deployment workflow, Nginx config
or process manager config here. Live GET checks on 2026-11-19 returned a Next.js
HTML 404 through Nginx for all three tested URLs:

- `/uploads/1795075085375-Dourleem-Interlocking-Ribbon-Logo-1-.png` (reported upload)
- `/uploads/1795070534028-1000730984.jpg.jpg` (currently referenced by the doctors page)
- `/uploads/1793046300927-zam-logo.png` (older committed image)

The runtime route fixes discovery of files that exist in the upload directory.
These HTTP checks cannot establish whether production files still exist, which
working directory the process uses, or whether deployment cleanup removed them.
The server owner must verify those details; a delivery route cannot recover lost bytes.

When deploying this fix (no new environment variable or Prisma migration):

1. Confirm the running application's working directory and check that its
   `public/uploads` contains the reported file and previously referenced images.
   Preserve/back up all existing image and video uploads before replacing a release.
2. Keep this image directory on persistent local storage across releases, and
   grant the Node.js user read/write/traverse access. A persistent bind mount or
   directory symlink can retain the existing application path. Do not assume the
   database volume or `VIDEO_UPLOAD_DIR` also persists images.
3. If earlier releases contain missing images, recover those files from the
   old directories or backups without overwriting existing files. Keep filenames
   and database URLs unchanged. Do not delete or reset storage.
4. Forward `/uploads/...` requests to Next.js, or explicitly serve that exact
   persistent image directory in the actual proxy configuration. Check the
   running proxy configuration before changing it; none is provided here.
5. After starting the new build, upload an image and GET its returned URL
   immediately. Expect 200, its image MIME type and matching bytes. Recheck old
   URLs and video GET/range delivery. No server restart should be needed per upload.

`pnpm test:production-fixes` exercises shared doctor validation and route handlers.
After `pnpm build`, `pnpm test:uploads:production` checks retrieval of an image
uploaded after a real production Next.js server starts. It also copies the same
bytes to a temporary static-only URL after startup and verifies that the file
exists on disk while its GET returns HTML 404, reproducing the original serving
mechanism's failure. The unchanged `/uploads/...` URL returns 200 and matching
bytes through the runtime route. Tests remove only their own generated fixtures
and never modify existing uploaded files.
