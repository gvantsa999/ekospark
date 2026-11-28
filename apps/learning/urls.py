from django.urls import path
from . import views

app_name = "learning"

urlpatterns = [
    path("", views.topic_list, name="list"),
    path("article/<slug:slug>/", views.article_detail, name="article"),
    path("quiz/<slug:slug>/", views.quiz_detail, name="quiz"),
    path("quiz/<slug:slug>/submit/", views.quiz_submit, name="quiz_submit"),
]
