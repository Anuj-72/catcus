from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from tasks.services import unassign_member_tasks

from .models import Project, ProjectMembership
from .serializers import (
    MemberAddSerializer,
    MembershipSerializer,
    ProjectDeleteSerializer,
    ProjectSerializer,
    ProjectWriteSerializer,
)
from .services import create_project, get_membership, require_admin


def paginated_response(request, queryset, serializer_class):
    paginator = PageNumberPagination()
    page = paginator.paginate_queryset(queryset, request)
    return paginator.get_paginated_response(
        serializer_class(page, many=True, context={"request": request}).data
    )


class ProjectListCreateView(APIView):
    def get(self, request):
        queryset = Project.objects.filter(
            memberships__user=request.user
        ).distinct()
        return paginated_response(request, queryset, ProjectSerializer)

    def post(self, request):
        serializer = ProjectWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        project = create_project(request.user, **serializer.validated_data)
        return Response(
            ProjectSerializer(project, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ProjectDetailView(APIView):
    def get(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        get_membership(request.user, project)
        return Response(
            ProjectSerializer(project, context={"request": request}).data
        )

    def patch(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        require_admin(request.user, project)
        serializer = ProjectWriteSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        for field, value in serializer.validated_data.items():
            setattr(project, field, value)
        project.save()
        return Response(
            ProjectSerializer(project, context={"request": request}).data
        )

    def delete(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        require_admin(request.user, project)
        serializer = ProjectDeleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data["confirm_name"] != project.name:
            return Response(
                {"detail": "name_mismatch"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        project.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MemberListCreateView(APIView):
    def get(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        get_membership(request.user, project)
        queryset = project.memberships.select_related("user").order_by(
            "joined_at"
        )
        return paginated_response(request, queryset, MembershipSerializer)

    def post(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        require_admin(request.user, project)
        serializer = MemberAddSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(
            email=serializer.validated_data["email"]
        ).first()
        if user is None:
            return Response(
                {"detail": "account_not_found"},
                status=status.HTTP_404_NOT_FOUND,
            )
        if ProjectMembership.objects.filter(
            project=project, user=user
        ).exists():
            return Response(
                {"detail": "already_member"},
                status=status.HTTP_409_CONFLICT,
            )
        membership = ProjectMembership.objects.create(
            project=project, user=user, role=ProjectMembership.Role.TEAM_MEMBER
        )
        return Response(
            MembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )


class MemberDetailView(APIView):
    def delete(self, request, pk, user_id):
        project = get_object_or_404(Project, pk=pk)
        require_admin(request.user, project)
        membership = get_object_or_404(
            ProjectMembership, project=project, user_id=user_id
        )
        if membership.role == ProjectMembership.Role.ADMIN:
            return Response(
                {"detail": "cannot_remove_admin"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user_id = membership.user_id
        with transaction.atomic():
            membership.delete()
            unassign_member_tasks(project, user_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
