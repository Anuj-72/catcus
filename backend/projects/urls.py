from django.urls import path

from . import views

urlpatterns = [
    path("projects", views.ProjectListCreateView.as_view(), name="project-list"),
    path("projects/<int:pk>", views.ProjectDetailView.as_view(), name="project-detail"),
    path(
        "projects/<int:pk>/members",
        views.MemberListCreateView.as_view(),
        name="project-members",
    ),
    path(
        "projects/<int:pk>/members/<uuid:user_id>",
        views.MemberDetailView.as_view(),
        name="project-member-detail",
    ),
]