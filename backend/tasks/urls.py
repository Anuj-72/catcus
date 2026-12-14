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
]