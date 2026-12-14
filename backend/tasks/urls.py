from django.urls import path

from . import views

urlpatterns = [
    path(
        "projects/<int:pk>/tasks",
        views.ProjectTaskListCreateView.as_view(),
        name="project-task-list",
    ),
    path("tasks/<int:pk>", views.TaskDetailView.as_view(), name="task-detail"),
    path(
        "tasks/<int:pk>/comments",
        views.TaskCommentListCreateView.as_view(),
        name="task-comments",
    ),
    path(
        "tasks/<int:pk>/checkpoints",
        views.TaskCheckpointListCreateView.as_view(),
        name="task-checkpoints",
    ),
    path(
        "checkpoints/<int:pk>",
        views.CheckpointDetailView.as_view(),
        name="checkpoint-detail",
    ),
    path(
        "projects/<int:pk>/task-requests",
        views.ProjectTaskRequestListCreateView.as_view(),
        name="project-task-request-list",
    ),
    path(
        "task-requests/<int:pk>",
        views.TaskRequestDetailView.as_view(),
        name="task-request-detail",
    ),
    path(
        "task-requests/<int:pk>/resubmit",
        views.TaskRequestResubmitView.as_view(),
        name="task-request-resubmit",
    ),
    path(
        "task-requests/<int:pk>/request-changes",
        views.TaskRequestRequestChangesView.as_view(),
        name="task-request-request-changes",
    ),
    path(
        "task-requests/<int:pk>/reject",
        views.TaskRequestRejectView.as_view(),
        name="task-request-reject",
    ),
    path(
        "task-requests/<int:pk>/accept",
        views.TaskRequestAcceptView.as_view(),
        name="task-request-accept",
    ),
    path(
        "task-requests/<int:pk>/comments",
        views.TaskRequestCommentListCreateView.as_view(),
        name="task-request-comments",
    ),
]