package com.resumematcher.dto;

public class MatchRequest {
    private String resume_text;
    private String job_description;

    // Constructors
    public MatchRequest() {
    }

    public MatchRequest(String resume_text, String job_description) {
        this.resume_text = resume_text;
        this.job_description = job_description;
    }

    // Getters and Setters
    public String getResume_text() {
        return resume_text;
    }

    public void setResume_text(String resume_text) {
        this.resume_text = resume_text;
    }

    public String getJob_description() {
        return job_description;
    }

    public void setJob_description(String job_description) {
        this.job_description = job_description;
    }
}
