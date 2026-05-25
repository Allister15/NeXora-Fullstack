package com.project.NexoraBackend.nexora.shared.exception;

public class ResourceNotFoundException extends NexoraException {

	public ResourceNotFoundException(String resource, String identifier) {
		super(resource + " not found: " + identifier, "RESOURCE_NOT_FOUND");
	}

}
