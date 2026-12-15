import { api, unwrap, fileUrl } from "./api";
export const getServices = () =>
  api
    .get("/services")
    .then(unwrap)
    .then((d) =>
      d.items.map((s) => ({
        ...s,
        desc: s.shortDescription,
        points: s.features,
        image: fileUrl(s.image),
      })),
    );
export const getProjects = () =>
  api
    .get("/projects", { params: { limit: 24 } })
    .then(unwrap)
    .then((d) =>
      d.items.map((p) => ({
        ...p,
        id: p._id,
        desc: p.description,
        image: fileUrl(p.coverImage),
      })),
    );
export const getUpdates = () =>
  api
    .get("/updates", { params: { limit: 20 } })
    .then(unwrap)
    .then((d) =>
      d.items.map((u) => ({
        ...u,
        id: u._id,
        date: u.publishedAt || u.createdAt,
        image: fileUrl(u.image),
      })),
    );
export const getSiteSettings = () => api.get("/settings/site").then(unwrap);
