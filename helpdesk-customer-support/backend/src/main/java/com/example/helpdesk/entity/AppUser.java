package com.example.helpdesk.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="app_users")
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false, unique=true, length=80) private String name;
 @Column(nullable=false, unique=true, length=160) private String email;
 @Column(nullable=false) private String password;
 @Enumerated(EnumType.STRING) @Column(nullable=false, length=30) private UserRole role;
 @Column(nullable=false) private LocalDateTime createdAt;
 protected AppUser() {}
 public AppUser(String name,String email,String password,UserRole role){this.name=name;this.email=email;this.password=password;this.role=role;}
 @PrePersist void created(){createdAt=LocalDateTime.now();}
 public Long getId(){return id;} public String getName(){return name;} public String getEmail(){return email;}
 public String getPassword(){return password;} public UserRole getRole(){return role;}
}
