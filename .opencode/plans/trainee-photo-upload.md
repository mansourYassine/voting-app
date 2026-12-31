# Trainee photo upload

Agreed defaults: photo is optional, one per trainee, chosen in the existing create/edit form (single submit), replaces/deletes old files, JPEG/PNG/WebP up to 5 MB, browser-side downscale to ~1200 px, public `/uploads` serving, initials fallback, photos on admin lists, committee and display screens.

Storage: `backend/uploads/trainees/<uuid>.<ext>` (bind-mounted via `./backend:/app`, gitignored), served at `/uploads`, URL stored in existing `trainees.photo_url`. No schema change (already applied).

## Tasks

### Backend
- [x] Install `multer` + `@types/multer` on the host backend workspace.
- [x] Add uploads config/storage helpers (`backend/src/utils/uploads.ts`): uploads root (`backend/uploads`), directory creation, multer memory upload with 5 MB limit, MIME→extension map (JPEG/PNG/WebP), save/delete file helpers ignoring missing files.
- [x] Extend trainee types/mapper/repository with `photo_url` / `photoUrl` (select, insert, update, return).
- [x] Accept optional multipart `photo` and `removePhoto` on `POST /api/trainee` and `PUT /api/trainee/:id`; keep JSON requests working and keep existing photo when no file is sent.
- [x] Photo lifecycle: save new file, replace + delete old after successful update, remove on `removePhoto`, delete file on trainee delete, clean up new file when DB write fails (e.g. duplicate).
- [x] Map multer/upload errors to clean 400/413 JSON responses.
- [x] Serve `/uploads` statically before auth routes (public, `nosniff`), gitignore `backend/uploads/`.

### Frontend
- [x] Add `photoUrl` to `Trainee`; add `TraineePayload` with optional `photoFile` / `removePhoto`; send `FormData` when a photo is involved (fix `buildHeaders` for `FormData`) and keep JSON otherwise.
- [x] Add `assetUrl(path)` in `config.ts` to resolve `/uploads/...` against `SERVER_BASE_URL`.
- [x] `Avatar`: optional `photoUrl` (and `alt`), image with initials fallback on missing/broken image.
- [x] Image preprocessing helper (`lib/image.ts`): validate type/size, downscale to max 1200 px, encode as JPEG/WebP, handle decode errors.
- [x] `TraineeForm`: photo preview, choose/change/remove controls, inline photo errors; create and edit pages pass `photoUrl` and submit payload.
- [x] Show trainee photos in admin trainees list and admin overview lists.
- [x] Document committee/display photo usage for the upcoming pages (DTOs already carry `photoUrl`).

### Verification & docs
- [x] Backend build and frontend lint/build inside containers.
- [x] Manual checks: create with photo, replace removes old file, remove returns to initials, delete removes file, invalid/oversized upload rejected, JSON calls without photo still work.
- [x] Update `AGENTS.md` and `.opencode/plans/voting-competition.md` status.

## Notes for upcoming screens

- Committee waiting/voting pages and the public `/display` pages are not built yet. Their data (`Trainee` DTO, voting snapshots) already includes `photoUrl`; render it with `Avatar photoUrl={...}` for small avatars or `<img src={assetUrl(photoUrl)} className="object-cover" />` for the large display photo, falling back to initials when `photoUrl` is null.
- `/uploads/trainees/<uuid>.<ext>` is public and unauthenticated so the display screen can load photos.
- Photos are stored on the host under `backend/uploads/trainees/` (bind-mounted, gitignored); back up that folder if needed.

