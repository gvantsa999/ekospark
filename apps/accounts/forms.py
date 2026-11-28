from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from .models import Profile


class SignUpForm(UserCreationForm):
    email = forms.EmailField(required=False)

    class Meta:
        model = User
        fields = ("username", "email", "password1", "password2")


class OnboardingForm(forms.ModelForm):
    class Meta:
        model = Profile
        fields = ["explorer_type", "avatar"]
        widgets = {
            "explorer_type": forms.RadioSelect,
            "avatar": forms.RadioSelect,
        }
