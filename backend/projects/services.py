from django.db import transaction
from django.http import Http404
from rest_framework.exceptions import PermissionDenied

from .models import Project, ProjectMembership


def get_membership(user, project):
    """Return the caller's membership or hide the project with a 404."""
    membership = ProjectMembership.objects.filter(project=project, user=user).first()
    if membership is None:
        raise Http404
    return membership


def require_admin(user, project):
    membership = get_membership(user, project)
    if membership.role != ProjectMembership.Role.ADMIN:
        raise PermissionDenied
    return membership


@transaction.atomic
def create_project(user, name, description=""):
    project = Project.objects.create(name=name, description=description)
    ProjectMembership.objects.create(
        project=project, user=user, role=ProjectMembership.Role.ADMIN
    )
    return project