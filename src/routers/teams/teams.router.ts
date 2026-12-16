import { Router } from "express";
import {
  authenticate,
  getCaller,
  requirePermanentPassword,
} from "../../middleware/authenticate.js";
import { parseAddTeamMemberRequest } from "../../resources/team/add-team-member-request.js";
import { parseChangeTeamMemberRoleRequest } from "../../resources/team/change-team-member-role-request.js";
import { parseCreateTeamRequest } from "../../resources/team/create-team-request.js";
import { removeTeamMember } from "../../services/teams/remove-team-member.js";
import { addTeamMember } from "./add-team-member.handler.js";
import { changeTeamMemberRole } from "./change-team-member-role.handler.js";
import { createTeam } from "./create-team.handler.js";
import { getTeam } from "./get-team.handler.js";
import { listTeams } from "./list-teams.handler.js";

export const teamsRouter = Router();

teamsRouter.use("/teams", authenticate, requirePermanentPassword);

teamsRouter.post("/teams", (req, res) => {
  const body = parseCreateTeamRequest(req.body);
  res.status(201).json(createTeam(getCaller(res), body));
});

teamsRouter.get("/teams", (_req, res) => {
  res.json(listTeams(getCaller(res).id));
});

teamsRouter.get("/teams/:teamId", (req, res) => {
  res.json(getTeam(getCaller(res).id, req.params.teamId));
});

teamsRouter.post("/teams/:teamId/members", (req, res) => {
  const body = parseAddTeamMemberRequest(req.body);
  res
    .status(201)
    .json(addTeamMember(getCaller(res).id, req.params.teamId, body));
});

teamsRouter.patch("/teams/:teamId/members/:userId", (req, res) => {
  const { teamId, userId } = req.params;
  const body = parseChangeTeamMemberRoleRequest(req.body);
  res.json(changeTeamMemberRole(getCaller(res).id, teamId, userId, body));
});

teamsRouter.delete("/teams/:teamId/members/:userId", (req, res) => {
  const { teamId, userId } = req.params;
  removeTeamMember(getCaller(res).id, teamId, userId);
  res.status(204).end();
});
